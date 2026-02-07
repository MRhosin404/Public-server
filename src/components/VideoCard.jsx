import React from "react";

const VideoCard = ({ video, onDelete, isAdmin }) => {
    return (
        <div className="card m-2" style={{ width: "18rem" }}>
            <img src={video.thumbnail} className="card-img-top" alt={video.title} />
            <div className="card-body">
                <h5 className="card-title">{video.title}</h5>
                <p className="card-text">{video.description}</p>
                {isAdmin && <button className="btn btn-danger" onClick={() => onDelete(video._id)}>Delete</button>}
            </div>
        </div>
    );
};

export default VideoCard;
