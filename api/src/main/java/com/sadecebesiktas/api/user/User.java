package com.sadecebesiktas.api.user;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.hibernate.annotations.SQLRestriction;

import com.sadecebesiktas.api.common.BaseEntity;
import com.sadecebesiktas.api.common.SearchText;
import com.sadecebesiktas.api.profile.SocialLink;
import com.sadecebesiktas.api.staff.Permission;
import com.sadecebesiktas.api.staff.PermissionGroup;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
@SQLRestriction("deleted = false")
public class User extends BaseEntity {

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.USER;

    // has every permission, set only by the startup seed
    @Column(nullable = false)
    private boolean superUser = false;

    // staff only, empty for everyone else
    @ManyToMany
    @JoinTable(name = "user_permission_groups",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "group_id"))
    private Set<PermissionGroup> groups = new HashSet<>();

    // name and email folded by SearchText, for the search boxes of the staff panel
    @Column(length = 400)
    private String searchText;

    @Column(length = 500)
    private String bio;

    // file name inside the profile photo folder
    private String photo;

    @ElementCollection
    @CollectionTable(name = "user_social_links", joinColumns = @JoinColumn(name = "user_id"))
    @OrderColumn(name = "position")
    private List<SocialLink> socialLinks = new ArrayList<>();

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) {
        this.fullName = fullName;
        updateSearchText();
    }

    public String getEmail() { return email; }
    public void setEmail(String email) {
        this.email = email;
        updateSearchText();
    }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public boolean isSuperUser() { return superUser; }
    public void setSuperUser(boolean superUser) { this.superUser = superUser; }

    public Set<PermissionGroup> getGroups() { return groups; }

    public Set<Permission> getPermissions() {
        if (superUser) return EnumSet.allOf(Permission.class);
        Set<Permission> all = EnumSet.noneOf(Permission.class);
        groups.forEach(g -> all.addAll(g.getPermissions()));
        return all;
    }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getPhoto() { return photo; }
    public void setPhoto(String photo) { this.photo = photo; }

    public String getPhotoUrl() {
        return photo == null ? null : "/api/uploads/profiles/" + photo;
    }

    public List<SocialLink> getSocialLinks() { return socialLinks; }

    // soft delete that frees the email, so the address can be used for a new account
    public void close() {
        setDeleted(true);
        setEmail(email + "~" + getId());
        groups.clear();
    }

    private void updateSearchText() {
        searchText = SearchText.normalize(fullName + " " + email);
    }
}
