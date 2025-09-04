package com.pcarchu.platepay.car.domain.entity;

import com.pcarchu.platepay.common.domain.BaseTimeEntity;
import com.pcarchu.platepay.member.domain.Member;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.util.List;

@Getter
@Entity
@Table(name="car")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(of = "carUid", callSuper=false)

public class Car extends BaseTimeEntity {
	@Id
	@Column(name = "car_uid")
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long carUid;

	@Comment("별명")
	@Column(name = "nickname", length = 50, nullable = false)
	private String nickName;

	@Comment("번호판 번호")
	@Column(name = "plate_num", length = 50, nullable = false)
	private String plateNum;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name="member_id", nullable = false)
	private Member member;

	//파일 추가해줘야함.


	@Comment("차종")
	@Column(name = "car_model", length = 50, nullable = false)
	private String carModel;

	@Builder
	public Car(String nickName,String plateNum, String carModel) {
		this.nickName = nickName;
		this.plateNum = plateNum;
		this.carModel = carModel;
	}
}
