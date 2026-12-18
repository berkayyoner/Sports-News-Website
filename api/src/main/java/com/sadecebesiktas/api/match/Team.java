package com.sadecebesiktas.api.match;

import org.hibernate.annotations.SQLRestriction;

import com.sadecebesiktas.api.common.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "teams")
@SQLRestriction("deleted = false")
public class Team extends BaseEntity {

    // club names are the same in Turkish and English, so no translation table here
    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(length = 500)
    private String logoUrl;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
}
