package com.booktime.backend.dto;

// 책 검색 결과 한 권 (화면에 보내는 모양)
public record BookSearchItem(String title, String author, String publisher, String thumbnail) {
}