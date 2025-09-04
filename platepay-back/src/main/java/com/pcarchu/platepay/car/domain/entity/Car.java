package com.pcarchu.platepay.car.domain.entity;

import com.pcarchu.platepay.common.domain.BaseTimeEntity;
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

	@Comment("번호판 번호")
	@Column(name = "plate_num", length = 50, nullable = false)
	private String plateNum;

	@Comment("차종")
	@Column(name = "car_model", length = 50, nullable = false)
	private String carModel;

	@Builder
	public Car(String plateNum, String carModel) {
		this.plateNum = plateNum;
		this.carModel = carModel;
	}
}
