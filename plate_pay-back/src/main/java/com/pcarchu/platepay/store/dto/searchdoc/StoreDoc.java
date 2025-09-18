package com.pcarchu.platepay.store.dto.searchdoc;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.*;
import org.springframework.data.elasticsearch.core.geo.GeoPoint;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Document(indexName = "store")
public class StoreDoc {

	@Id
	@Field(name = "store_uid", type = FieldType.Long)
	private Long storeUid;

	@Field(name = "store_name", type = FieldType.Text, analyzer = "nori")
	private String storeName;

	@Field(name = "store_type", type = FieldType.Keyword)
	private String storeType;

	@Field(name = "store_type_desc", type = FieldType.Text)
	private String storeTypeDesc;

	@Field(type = FieldType.Text)
	private String address;

	@Field(name = "road_address", type = FieldType.Text)
	private String roadAddress;

	@Field(name = "store_phone_num", type = FieldType.Keyword)
	private String storePhoneNum;

	@Field(name = "store_url", type = FieldType.Keyword)
	private String storeUrl;

	@GeoPointField
	private GeoPoint location;
}

