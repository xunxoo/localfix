function LogoMark({ className }) {

    return (

        <svg
            viewBox="0 0 512 512"
            className={className}
            aria-hidden="true"
        >
            <rect width="512" height="512" rx="114" fill="#6338F5" />
            <path d="M256 412 C 198 332 148 292 148 218 A 108 108 0 1 1 364 218 C 364 292 314 332 256 412 Z" fill="#fff" />
            <rect x="242" y="150" width="28" height="76" rx="14" fill="#6338F5" />
            <circle cx="256" cy="256" r="16" fill="#6338F5" />
        </svg>

    );

}

export default LogoMark;
