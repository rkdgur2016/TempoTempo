package com.web.tempo.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserDTO {

    private String userId;
    private String password;
    private String name;
    private Integer userState; // 회원 상태 (1: 정상, 0: 탈퇴)
    private Integer subscribeState; // 구독 상태 (0: 무료, 1: 유료)
    private Integer grade;
    private String createdDate;
    private String deletedDate;

    private Double height;
    private Double weight;
    private Double skeletalMuscle;
    private Integer age;
    private Integer gender; // 1: MALE, 2: FEMALE
    private String level;
    private String goal;

    @Override
    public String toString() {
        return "UserDTO [userId=" + userId + ", name=" + name + ", gender=" + gender + ", age=" + age + ", height="
                + height + ", weight=" + weight + "]";
    }

}
