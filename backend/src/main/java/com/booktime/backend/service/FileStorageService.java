package com.booktime.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    private final Path uploadDir;

    public FileStorageService(@Value("${app.upload-dir}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    // 저장하고 DB에 넣을 경로를 돌려줌. 파일이 없으면 null
    public String save(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        // 1) 확장자 검사
        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        if (extension == null || !ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "이미지는 jpg, png, webp 파일만 올릴 수 있습니다.");
        }

        // 2) 겹치지 않는 새 이름 만들기
        String savedName = UUID.randomUUID() + "." + extension.toLowerCase();

        // 3) 폴더가 없으면 만들고 저장
        try {
            Files.createDirectories(uploadDir);
            file.transferTo(uploadDir.resolve(savedName));
        } catch (IOException e) {
            throw new UncheckedIOException("파일 저장에 실패했습니다.", e);
        }

        return "/uploads/" + savedName;
    }

    // 더 이상 안 쓰는 사진 삭제. 실패해도 리뷰 처리는 막지 않고 기록만 남김
    public void delete(String savedPath) {
        if (savedPath == null) {
            return;
        }
        try {
            String fileName = Path.of(savedPath).getFileName().toString();
            Files.deleteIfExists(uploadDir.resolve(fileName));
        } catch (IOException e) {
            log.warn("파일 삭제 실패: {}", savedPath, e);
        }
    }
}