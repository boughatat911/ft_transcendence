

const stats = [
    {
        label: "Today's sales",
        value: "12.450 MAD",
    },
    {
        label: "Cash balance",
        value: "28.650 MAD",
    },
    {
        label: "Estimated profit",
        value: "9.210 MAD",
    },
    {
        label: "Orders",
        value: "148 MAD",
    },

];


export default function StatsCards() {
    return (
        <div className="auth-metrics-card">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className="metric-row"
                >
                    <span className="metric-label">
                        {stat.label}
                    </span>

                    <span className="metric-value">
                        {stat.value}
                    </span>
                </div>
            ))}
        </div>
    )
}