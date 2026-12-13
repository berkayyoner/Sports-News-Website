package com.sadecebesiktas.api.profile;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class UploadConfig implements WebMvcConfigurer {

    private final PhotoStorage photos;

    public UploadConfig(PhotoStorage photos) {
        this.photos = photos;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/api/uploads/profiles/**")
                .addResourceLocations(photos.folder().toUri().toString());
    }
}
