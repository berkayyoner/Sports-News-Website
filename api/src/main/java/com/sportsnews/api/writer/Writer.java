package com.sportsnews.api.writer;

import org.hibernate.annotations.SQLRestriction;

import com.sportsnews.api.common.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

// a columnist; their columns are ordinary news that point to them
@Entity
@Table(name = "writers")
@SQLRestriction("deleted = false")
public class Writer extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String bio;

    @Column(length = 500)
    private String photoUrl;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
}
