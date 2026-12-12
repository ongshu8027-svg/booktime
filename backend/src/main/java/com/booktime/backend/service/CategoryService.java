package com.booktime.backend.service;

import com.booktime.backend.domain.Category;
import com.booktime.backend.dto.CategoryResponse;
import com.booktime.backend.mapper.CategoryMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryMapper categoryMapper;

    public List<CategoryResponse> getCategoryTree() {
        List<Category> all = categoryMapper.findAll();

        // 1) 대분류(부모 없음)만 먼저 담기
        Map<Long, CategoryResponse> parents = new LinkedHashMap<>();
        for (Category c : all) {
            if (c.getParentId() == null) {
                parents.put(c.getCategoryId(), new CategoryResponse(c));
            }
        }

        // 2) 소분류는 부모의 children에 넣기
        for (Category c : all) {
            if (c.getParentId() != null) {
                CategoryResponse parent = parents.get(c.getParentId());
                if (parent != null) {
                    parent.getChildren().add(new CategoryResponse(c));
                }
            }
        }

        return new ArrayList<>(parents.values());
    }
}