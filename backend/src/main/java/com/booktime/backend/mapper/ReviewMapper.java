package com.booktime.backend.mapper;

import com.booktime.backend.domain.Review;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ReviewMapper {
    void insert(Review review);
}