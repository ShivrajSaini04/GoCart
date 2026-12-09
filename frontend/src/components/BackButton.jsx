import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../style/backButton.css';

const BackButton = ({ to, onClick, label = 'Go back', className = '' }) => {
    const buttonClassName = `gocart-back-button ${className}`.trim();
    const contents = (
        <>
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
        </>
    );

    if (onClick) {
        return (
            <button
                type="button"
                className={buttonClassName}
                onClick={onClick}
            >
                {contents}
            </button>
        );
    }

    return (
        <Link to={to} className={buttonClassName}>
            {contents}
        </Link>
    );
};

export default BackButton;
