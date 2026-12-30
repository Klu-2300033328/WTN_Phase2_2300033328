package com.booknest;

import jakarta.persistence.*;
import java.util.*;

@Converter
public class ListConverter implements AttributeConverter<List<String>, String> {
    public String convertToDatabaseColumn(List<String> list) { return list == null ? "" : String.join("\n", list); }
    public List<String> convertToEntityAttribute(String s) {
        return s == null || s.isEmpty() ? new ArrayList<>() : new ArrayList<>(List.of(s.split("\n")));
    }
}
