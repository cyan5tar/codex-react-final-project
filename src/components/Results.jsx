import React, { useContext } from 'react'
import { UserContext } from './UserContext'

const Results = ({ element, artwork }) => {
    const { name } = useContext(UserContext);

    return (
        <div>
            <p>
                <strong>{name}</strong>, your element is: {element}
            </p>
            {artwork ? (
                <div className="artwork">
                    <h2>{artwork.title}</h2>
                    <img src={artwork.primaryImage} alt={artwork.title} />
                    <p>{artwork.artistDisplayName}</p>
                    <p>{artwork.objectDate}</p>
                </div>
            ) : (
                <p>Loading artwork...</p>
            )}
        </div>
    )
}

export default Results