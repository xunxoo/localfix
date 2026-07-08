package com.junsu.localfix.ai.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AiAnalyzeRequest {

    private String imageUrl;

    private Double latitude;

    private Double longitude;

    private String address;

}