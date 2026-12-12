package com.booktime.backend.dto;

import com.booktime.backend.domain.Category;
import lombok.Getter;

import java.util.ArrayList;
import java.util.List;

@Getter
public class CategoryResponse {
    private final Long categoryId;
    private final String name;
    private final List<CategoryResponse> children = new ArrayList<>();

    public CategoryResponse(Category category) {
        this.categoryId = category.getCategoryId();
        this.name = category.getName();
    }
}