import type { ButtonHTMLAttributes } from "react";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "danger";
}

const variants = {
    primary: "bg-violet-600 text-white hover:bg-violet-500",
    secondary: "bg-zinc-800 text-white hover:bg-zinc-700",
    ghost: "bg-transparent text-zinc-400 hover:bg-zinc-800 hover:text-white",
    danger: "bg-red-600 text-white hover:bg-red-500"
};

function Button({
    children,
    variant = "primary",
    className = "",
    type = "button",
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`
                inline-flex items-center justify-center gap-2
                rounded-xl px-5 py-3
                text-sm font-medium
                transition-colors
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${variants[variant]}
                ${className}
            `}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;