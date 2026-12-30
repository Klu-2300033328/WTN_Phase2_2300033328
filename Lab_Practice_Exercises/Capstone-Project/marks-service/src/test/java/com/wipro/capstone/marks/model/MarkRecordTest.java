package com.wipro.capstone.marks.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MarkRecordTest {
    @Test
    void computeGrade_assignsExpectedLetters() {
        assertEquals("A+", MarkRecord.computeGrade(95));
        assertEquals("A", MarkRecord.computeGrade(82));
        assertEquals("B", MarkRecord.computeGrade(74));
        assertEquals("C", MarkRecord.computeGrade(61));
        assertEquals("D", MarkRecord.computeGrade(45));
        assertEquals("F", MarkRecord.computeGrade(30));
    }
}
