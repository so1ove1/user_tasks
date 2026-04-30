package ru.isu.taskmanager.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class CommentResponse {

    private Integer id;
    private Integer task_id;
    private Integer user_id;
    private String username;
    private String content;
    private LocalDateTime timestamp;

    public CommentResponse(Comment comment) {
        this.id        = comment.getId();
        this.task_id   = comment.getTask().getId();
        this.user_id   = comment.getUser().getId();
        this.username  = comment.getUser().getUsername();
        this.content   = comment.getContent();
        this.timestamp = comment.getTimestamp();
    }
}
