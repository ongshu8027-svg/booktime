package com.booktime.backend.mapper;

import com.booktime.backend.domain.Category;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CategoryMapper {
    List<Category> findAll();
    int countById(Long categoryId);
}