package com.booknest.book.entity;

import jakarta.persistence.*;
import java.util.*;

@Entity
@Table(name = "books")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title, subtitle, author, category, isbn, language, reviews, shortReviews, badge, cover, theme, seller;
    @Column(name = "publication_year")
    public Integer year;
    public Double rating;
    public int price, copies;
    public Integer mrp;
    @Column(length = 4000)
    public String description;
    @Convert(converter = ListConverter.class)
    @Column(length = 4000)
    public List<String> gallery = new ArrayList<>();
    @Convert(converter = ListConverter.class)
    public List<String> tags = new ArrayList<>();
    @Transient public long available;
    @Transient public long issuedCount;
    @Transient public long reservedCount;
    @Transient public long requestedCount;
}
