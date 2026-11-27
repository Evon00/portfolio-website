package com.jh.backend.dto.post.response;

import io.swagger.v3.oas.annotations.media.Schema;

public record IncreasePostViewResponseDto(

        @Schema(description = "조회수 (이번 조회 반영)", example = "128")
        Long postView
) {
}
