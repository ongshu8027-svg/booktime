package com.booktime.backend.controller;

import com.booktime.backend.dto.BookSearchItem;
import com.booktime.backend.service.BookSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookSearchService bookSearchService;

    @GetMapping("/search")
    public List<BookSearchItem> search(@RequestParam String query) {
        return bookSearchService.search(query);
    }
}