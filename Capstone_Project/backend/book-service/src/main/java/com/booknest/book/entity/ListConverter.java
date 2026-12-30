package com.booknest.book.entity;

import jakarta.persistence.*;
import java.util.*;

@Converter
public class ListConverter implements AttributeConverter<List<String>, String> {
    @Override
    public String convertToDatabaseColumn(List<String> list) {
        return list == null ? "" : String.join("\n", list);
    }

    @Override
    public List<String> convertToEntityAttribute(String s) {
        return s == null || s.isEmpty() ? new ArrayList<>() : new ArrayList<>(List.of(s.split("\n")));
    }
}
