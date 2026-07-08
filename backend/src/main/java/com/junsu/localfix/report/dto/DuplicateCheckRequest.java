package com.junsu.localfix.report.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DuplicateCheckRequest {

    private String category;

    private Double latitude;

    private Double longitude;

}