package com.booktime.backend.controller;

import com.booktime.backend.dto.ApiError;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 1) 우리가 직접 던진 에러 (없는 리뷰 404, 남의 글 403, 중복 아이디 409 등)
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiError> handleStatus(ResponseStatusException e) {
        HttpStatus status = HttpStatus.valueOf(e.getStatusCode().value());
        return toResponse(status, status.name(), e.getReason());
    }

    // 2) @Valid 검사에서 걸린 에러: 어느 칸이 틀렸는지 같이 알려줌
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException e) {
        List<ApiError.FieldItem> errors = e.getBindingResult().getFieldErrors().stream()
                .map(f -> new ApiError.FieldItem(f.getField(), f.getDefaultMessage()))
                .toList();
        ApiError body = new ApiError(400, "INVALID_INPUT", "입력값을 확인해주세요.", errors);
        return ResponseEntity.badRequest().body(body);
    }

    // 3) JSON 모양이 깨졌거나, 숫자 자리에 글자가 온 경우 (/api/reviews/abc)
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiError> handleBadFormat(Exception e) {
        return toResponse(HttpStatus.BAD_REQUEST, "BAD_REQUEST", "요청 형식이 올바르지 않습니다.");
    }

    // 4) 5MB보다 큰 파일
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiError> handleFileSize(MaxUploadSizeExceededException e) {
        return ResponseEntity.status(413)
                .body(new ApiError(413, "FILE_TOO_LARGE", "사진은 5MB 이하만 올릴 수 있습니다.", null));
    }

    // 5) 나머지 전부
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleEtc(Exception e) {
        // Spring이 이미 상태 코드를 정해둔 에러 (없는 주소 404, 잘못된 메서드 405 등)
        if (e instanceof ErrorResponse springError) {
            HttpStatus status = HttpStatus.valueOf(springError.getStatusCode().value());
            return toResponse(status, status.name(), "요청을 처리할 수 없습니다.");
        }
        // 예상 못 한 에러: 자세한 내용은 서버 로그에만 남김
        log.error("처리하지 못한 에러", e);
        return toResponse(HttpStatus.INTERNAL_SERVER_ERROR, "SERVER_ERROR", "서버에 문제가 생겼습니다. 잠시 후 다시 시도해주세요.");
    }

    private ResponseEntity<ApiError> toResponse(HttpStatus status, String code, String message) {
        return ResponseEntity.status(status).body(new ApiError(status.value(), code, message, null));
    }
}