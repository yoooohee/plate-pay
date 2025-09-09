package com.pcarchu.platepay.store.searchdoc;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.*;
import org.springframework.data.elasticsearch.core.geo.GeoPoint;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Document(indexName = "stores")
public class StoreDoc {

	@Id
	private Long storeUid;

	@Field(type = FieldType.Text)
	private String storeName;

	@Field(type = FieldType.Keyword)
	private String storeType;               // enum이면 name() 저장 권장

	@Field(type = FieldType.Text)
	private String storeTypeDesc;

	@Field(type = FieldType.Text)
	private String address;

	@Field(type = FieldType.Text)
	private String roadAddress;

	@Field(type = FieldType.Keyword)
	private String storePhoneNum;

	@Field(type = FieldType.Keyword)
	private String storeUrl;

	@GeoPointField
	private GeoPoint location;
}
