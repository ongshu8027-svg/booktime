package com.booktime.backend.dto;

import java.util.List;

// 카카오가 보내준 응답에서 우리가 쓸 값만 받는 틀
public record KakaoBookResponse(List<Document> documents) {

    public record Document(String title, List<String> authors, String publisher, String thumbnail) {
    }
}