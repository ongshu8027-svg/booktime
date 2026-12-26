package com.booktime.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL) // 값이 null인 항목은 응답에서 뺌
public class ApiError {
    private final int status;
    private final String code;
    private final String message;
    private final List<FieldItem> errors; // 입력값이 틀렸을 때만 채움

    // 어느 칸이 왜 틀렸는지
    @Getter
    @AllArgsConstructor
    public static class FieldItem {
        private final String field;
        private final String message;
    }
}