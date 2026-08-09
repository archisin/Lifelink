import { cn } from "../../lib/utils";

const Button = ({ className, variant = "primary", size = "md", ...props }) => {
    const variants = {
        primary: "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20",
        secondary: "bg-secondary hover:bg-secondary/90 text-white shadow-lg shadow-secondary/20",
        outline: "border border-white/20 hover:bg-white/10 text-white",
        ghost: "hover:bg-white/10 text-white",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2",
        lg: "px-6 py-3 text-lg",
    };

    return (
        <button
            className={cn(
                "rounded-full font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        />
    );
};

export default Button;
