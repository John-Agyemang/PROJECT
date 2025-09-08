import React from "react";

const QueueItem = React.memo(
  ({ queue, index, isCurrentUserSpot, onDelete, handleExitQueue }) => {
    if (!queue) return null;

    const isServing = queue.status === "serving";
    const isCompleted = queue.status === "completed";

    return (
      <article
        className={`queue-item 
          ${isServing ? "serving" : ""} 
          ${isCompleted ? "completed" : ""} 
          ${isCurrentUserSpot ? "my-spot" : ""}`}
      >
        <div className="queue-header">
          <span className="queue-number">#{index + 1}</span>
          <h4 className="queue-name">{queue.name}</h4>

          {/* Exit Queue Button */}
          {isCurrentUserSpot && queue.status === "waiting" && (
            <button
              onClick={() => handleExitQueue(queue.id)}
              className="queue-btn exit-queue-btn"
              title="Exit Queue"
              aria-label="Exit Queue"
            >
              <i className="fas fa-sign-out-alt"></i> Exit Queue
            </button>
          )}

          {/* Delete Button */}
          {onDelete && isCompleted && (
            <button
              onClick={() => onDelete(queue.id, queue.name)}
              className="queue-btn delete-queue-btn"
              title="Delete Queue Entry"
              aria-label="Delete Queue Entry"
            >
              <i className="fas fa-trash"></i>
            </button>
          )}
        </div>

        <p className="queue-description">
          Description: {queue.description || "N/A"}
        </p>
        {queue.service_name && (
          <p className="queue-service">Service: {queue.service_name}</p>
        )}
        <p className="queue-status">
          Status:{" "}
          <span className={`status-badge status-${queue.status}`}>
            {queue.status ? queue.status.toUpperCase() : "N/A"}
          </span>
        </p>
        <p className="queue-time">
          Created:{" "}
          {queue.created_at
            ? new Date(queue.created_at).toLocaleTimeString()
            : "N/A"}
        </p>

        {isServing && <span className="serving-status">CURRENTLY SERVING</span>}
        {isCompleted && <span className="completed-status">COMPLETED</span>}
      </article>
    );
  }
);

export default QueueItem;
