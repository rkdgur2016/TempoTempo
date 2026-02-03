package com.web.tempo.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TempoResult {
    private double totalSetDuration;
    private double singleRepDuration;
    private double eccentric;
    private double pause;
    private double concentric;
    private String analysisNote;
}
