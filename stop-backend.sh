#!/usr/bin/env bash
set -euo pipefail

PORT=8081

if command -v powershell.exe >/dev/null 2>&1; then
  powershell.exe -NoProfile -ExecutionPolicy Bypass -Command '
    $ErrorActionPreference = "Stop"
    $owners = @(Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue |
      Select-Object -ExpandProperty OwningProcess -Unique)
    if ($owners.Count -eq 0) {
      Write-Output "No process is listening on port 8081."
      exit 0
    }
    foreach ($ownerId in $owners) {
      $process = Get-CimInstance Win32_Process -Filter "ProcessId = $ownerId" -ErrorAction Stop
      if (-not $process) { continue }
      if ($process.Name -notmatch "^java(w)?\.exe$" -or
          $process.CommandLine -notmatch "com\.winprotech\.accountprocessing\.AccountProcessingApplication") {
        Write-Error "Port 8081 is not owned by this Spring Boot application (PID $ownerId); leaving it running."
        exit 2
      }

      $parent = Get-CimInstance Win32_Process -Filter "ProcessId = $($process.ParentProcessId)" -ErrorAction SilentlyContinue
      if ($parent -and $parent.CommandLine -match "spring-boot:run" -and
          $parent.CommandLine -match "account-backend") {
        Stop-Process -Id $parent.ProcessId -Force -ErrorAction SilentlyContinue
        Write-Output "Stopped Maven runner PID $($parent.ProcessId)."
      }
      Stop-Process -Id $ownerId -Force
      Write-Output "Stopped backend process PID $ownerId on port 8081."
    }
  '
  exit $?
fi

if command -v lsof >/dev/null 2>&1; then
  owner_pids="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN || true)"
  if [[ -z "$owner_pids" ]]; then
    printf 'No process is listening on port %s.\n' "$PORT"
    exit 0
  fi
  while IFS= read -r owner_pid; do
    process_command="$(ps -p "$owner_pid" -o args=)"
    if [[ "$process_command" != *com.winprotech.accountprocessing.AccountProcessingApplication* ]]; then
      printf 'Port %s is not owned by this Spring Boot application (PID %s); leaving it running.\n' "$PORT" "$owner_pid" >&2
      exit 2
    fi
    parent_pid="$(ps -p "$owner_pid" -o ppid= | tr -d ' ')"
    parent_command="$(ps -p "$parent_pid" -o args= 2>/dev/null || true)"
    if [[ "$parent_command" == *spring-boot:run* && "$parent_command" == *account-backend* ]]; then
      kill "$parent_pid" 2>/dev/null || true
      printf 'Stopped Maven runner PID %s.\n' "$parent_pid"
    fi
    kill "$owner_pid"
    printf 'Stopped backend process PID %s on port %s.\n' "$owner_pid" "$PORT"
  done <<< "$owner_pids"
  exit 0
fi

printf 'Cannot inspect port %s: install PowerShell or lsof.\n' "$PORT" >&2
exit 1
