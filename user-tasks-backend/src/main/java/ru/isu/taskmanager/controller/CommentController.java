package ru.isu.taskmanager.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.isu.taskmanager.model.*;
import ru.isu.taskmanager.repository.CommentRepository;
import ru.isu.taskmanager.repository.TaskRepository;
import ru.isu.taskmanager.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CommentController {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/comments/taskId={taskId}")
    public ResponseEntity<List<CommentResponse>> getCommentsByTask(
            @PathVariable("taskId") Integer taskId) {

        List<Comment> comments = commentRepository.findCommentsByTask(taskId);

        List<CommentResponse> response = comments.stream()
                .map(CommentResponse::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/addComment")
    public ResponseEntity<CommentResponse> createComment(
            @RequestBody CommentRequest commentRequest) {

        Task task = taskRepository.getById(commentRequest.getTask_id());
        User user = userRepository.getById(commentRequest.getUser_id());

        if (task == null || user == null) {
            return ResponseEntity.notFound().build();
        }

        Comment comment = new Comment(task, user, commentRequest.getContent());
        commentRepository.save(comment);

        return ResponseEntity.ok(new CommentResponse(comment));
    }

    @PostMapping("/updateComment/{commentId}")
    public ResponseEntity<CommentResponse> updateComment(
            @PathVariable Integer commentId,
            @RequestBody CommentRequest commentRequest) {

        Comment comment = commentRepository.findById(commentId).orElse(null);
        if (comment == null) {
            return ResponseEntity.notFound().build();
        }

        comment.setContent(commentRequest.getContent());
        commentRepository.save(comment);

        return ResponseEntity.ok(new CommentResponse(comment));
    }

    @PostMapping("/deleteComment/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Integer commentId) {

        if (commentRepository.existsById(commentId)) {
            commentRepository.deleteById(commentId);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
