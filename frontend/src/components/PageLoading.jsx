import Loading from './Loading';
import '../style/pageLoading.css';

const PageLoading = ({ message = 'Loading...', className = '' }) => (
    <div className={`page-loading ${className}`.trim()} role="status" aria-live="polite">
        <Loading />
        <p>{message}</p>
    </div>
);

export default PageLoading;
