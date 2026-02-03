# Algorithm Specification: SMI-based Real-Physics Tempo

본 문서는 Tempo Master의 핵심 엔진인 **SMI 기반 실시간 물리 템포 보정 알고리즘**의 상세 명세를 정의합니다.

## 1. 개요 (Abstract)
단순한 시간 분할 방식에서 벗어나, 사용자의 **신체 밸런스(신장 대비 근육량)**와 **중량 저항성**을 결합하여 '체감 강도'를 산출하고, 이에 따른 물리 법칙을 템포에 반영하는 것을 목적으로 합니다.

## 2. 입력 변수 (Input Variables)
- `Height (cm)`: 사용자의 신장
- `Weight (kg)`: 사용자의 현재 체중
- `Skeletal Muscle (kg)`: 골격근량
- `Goal`: 훈련 목적 (Hypertrophy, Strength, Endurance)
- `Lift Weight (kg)`: 수행할 중량
- `Reps`: 반복 횟수

## 3. 핵심 수식 (Key Formulas)

### 3.1 신체 성능 지표 (SMI)
신장 대비 근육의 밀도를 나타내며, 신체의 엔진 파워를 결정합니다.
> **SMI = 골격근량(kg) / (신장(m))^2**
- *기준*: 남성 표준 보정 계수 **10.0** 사용.

### 3.2 체감 중량비 (Effective Ratio)
실제 들어올리는 무게 비율에 사용자의 신체 성능을 나누어 산출합니다.
> **Effective Ratio = (Lift Weight / Body Weight) / (SMI / Standard SMI)**
- **해석**: SMI가 높을수록(강할수록) Effective Ratio가 낮아져 무게를 가볍게 체감함.

## 4. 물리 보정 로직 (Modifiers)

### 4.1 이완 제어 (Eccentric Modifier)
부상 방지를 위한 중력 제어 타임입니다.
- **IF Ratio >= 1.0**: `Eccentric Time + 1.0s` (무거운 중량은 더 신중하게 하강)

### 4.2 반동 억제 (Pause Modifier)
탄성 이용을 방지하고 순수 근력을 사용하게 하는 구간입니다.
- **IF Ratio >= 1.0**: `Pause Time = Max(Current, 1.0s)` (최소 1초 이상의 정지 강제)

### 4.3 Grinding 효과 (Concentric Modifier)
힘-속도 곡선(Force-Velocity Curve)에 따른 수축 속도 지연입니다.
- **Ratio < 1.0**: 1.0s (Explosive Phase)
- **1.0 <= Ratio < 1.3**: 1.5s (Heavy Phase)
- **1.3 <= Ratio < 1.6**: 2.5s (Very Heavy / Slow Phase)
- **Ratio >= 1.6**: 3.0s (Max Effort / Grinding Phase)

## 5. 최종 산출물 (Output)
- **Single Rep Duration**: 보정된 (Ecc + Pause + Con)
- **Total Set Duration**: (Single Rep Duration) * Reps
- **Phase Split**: 가변적 초(s) 단위 리듬 제공
