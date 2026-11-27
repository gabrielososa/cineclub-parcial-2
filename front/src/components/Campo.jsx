export default function Campo({
    name,
    label,
    register,
    errors,
    multiline = false,
    children,
    ...props
}) {
    const Tag = multiline ? "textarea" : children ? "select" : "input"
    return (
        <div className={`campo ${multiline ? "ancho" : ""}`}>
            <label htmlFor={name}>{label}</label>
            <Tag
                id={name}
                {...register(name)}
                {...props}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
            >
                {children}
            </Tag>
            {errors[name] && (
                <span className="error-campo" id={`${name}-error`}>
                    {errors[name].message}
                </span>
            )}
        </div>
    )
}
