package com.winprotech.accountprocessing.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    private Map<String, String> errors;
    private LocalDateTime timestamp = LocalDateTime.now();

    public ApiResponse() {}

    // ── Getters / Setters ─────────────────────────────────────────────────────
    public boolean isSuccess()                  { return success; }
    public String getMessage()                  { return message; }
    public T getData()                          { return data; }
    public Map<String, String> getErrors()      { return errors; }
    public LocalDateTime getTimestamp()         { return timestamp; }

    public void setSuccess(boolean success)                 { this.success = success; }
    public void setMessage(String message)                  { this.message = message; }
    public void setData(T data)                             { this.data = data; }
    public void setErrors(Map<String, String> errors)       { this.errors = errors; }
    public void setTimestamp(LocalDateTime timestamp)       { this.timestamp = timestamp; }

    // ── Static factories ──────────────────────────────────────────────────────
    public static <T> ApiResponse<T> success(String message, T data) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = true; r.message = message; r.data = data; return r;
    }

    public static <T> ApiResponse<T> success(String message) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = true; r.message = message; return r;
    }

    public static <T> ApiResponse<T> failure(String message) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = false; r.message = message; return r;
    }

    public static <T> ApiResponse<T> validationFailure(String message, Map<String, String> errors) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = false; r.message = message; r.errors = errors; return r;
    }
}
