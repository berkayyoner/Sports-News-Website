package com.sportsnews.api.writer;

public record WriterResponse(Long id, String name, String bio, String photoUrl) {

    static WriterResponse from(Writer writer) {
        return new WriterResponse(writer.getId(), writer.getName(), writer.getBio(), writer.getPhotoUrl());
    }
}
