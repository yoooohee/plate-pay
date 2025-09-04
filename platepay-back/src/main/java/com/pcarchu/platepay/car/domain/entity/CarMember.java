package com.pcarchu.platepay.car.domain.entity;

import com.pcarchu.platepay.common.domain.BaseTimeEntity;
import com.pcarchu.platepay.member.domain.Member;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

@Getter
@Entity
@Table(name="car_member")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(of = "carMemberUid", callSuper=false)
public class CarMember extends BaseTimeEntity {

	@Id
	@Column(name = "car_member_uid")
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long carMemberUid;

	@Comment("차 별명")
	@Column(name = "nickname", length = 50, nullable = false)
	private String nickname;

	@Comment("차")
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name="member_id", nullable = false)
	private Member member;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name="car_id", nullable = false)
	private Car car;

	@Builder
	public CarMember(String nickname,Member member, Car car) {
		this.nickname = nickname;
		this.member = member;
		this.car = car;
	}
}
