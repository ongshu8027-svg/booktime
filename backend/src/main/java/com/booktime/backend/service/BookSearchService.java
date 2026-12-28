package com.booktime.backend.service;

import com.booktime.backend.dto.BookSearchItem;
import com.booktime.backend.dto.KakaoBookResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;

@Slf4j
@Service
public class BookSearchService {

    private final RestClient restClient;

    public BookSearchService(@Value("${kakao.rest-api-key}") String apiKey) {
        // 카카오가 느리면 계속 기다리지 않고 포기: 연결 3초, 응답 5초
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(5));

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .baseUrl("https://dapi.kakao.com")
                .defaultHeader("Authorization", "KakaoAK " + apiKey)
                .build();
    }

    public List<BookSearchItem> search(String query) {
        if (!StringUtils.hasText(query)) {
            return List.of();
        }

        KakaoBookResponse response;
        try {
            response = restClient.get()
                    .uri("/v3/search/book?query={query}&size=10", query.trim())
                    .retrieve()
                    .body(KakaoBookResponse.class);
        } catch (RestClientException e) {
            // 자세한 이유는 서버 로그에만 남기고, 화면에는 안내 문구만 보냄
            log.warn("카카오 책 검색 실패", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "책 정보를 불러오지 못했습니다. 직접 입력해주세요.");
        }

        if (response == null || response.documents() == null) {
            return List.of();
        }
        return response.documents().stream()
                .map(this::toItem)
                .toList();
    }

    // 카카오 모양 → 우리 모양. 저자가 여러 명이면 "A, B"로 합침
    private BookSearchItem toItem(KakaoBookResponse.Document doc) {
        String author = doc.authors() == null ? "" : String.join(", ", doc.authors());
        return new BookSearchItem(doc.title(), author, doc.publisher(), doc.thumbnail());
    }
}