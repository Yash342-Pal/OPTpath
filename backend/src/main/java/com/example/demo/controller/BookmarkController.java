package com.example.demo.controller;

import com.example.demo.dto.BookmarkRequest;
import com.example.demo.dto.BookmarkResponse;
import com.example.demo.service.BookmarkService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookmarks")
@RequiredArgsConstructor
public class BookmarkController {

    private final BookmarkService bookmarkService;

    @GetMapping
    public ResponseEntity<List<BookmarkResponse>> getBookmarks(
            Authentication authentication,
            @RequestParam(required = false) String type
    ) {
        return ResponseEntity.ok(bookmarkService.getBookmarks(authentication.getName(), type));
    }

    @PostMapping
    public ResponseEntity<BookmarkResponse> addBookmark(
            Authentication authentication,
            @Valid @RequestBody BookmarkRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookmarkService.addBookmark(authentication.getName(), request));
    }

    @DeleteMapping("/{itemType}/{itemId}")
    public ResponseEntity<Void> removeBookmark(
            Authentication authentication,
            @PathVariable String itemType,
            @PathVariable Long itemId
    ) {
        bookmarkService.removeBookmark(authentication.getName(), itemType, itemId);
        return ResponseEntity.noContent().build();
    }
}
