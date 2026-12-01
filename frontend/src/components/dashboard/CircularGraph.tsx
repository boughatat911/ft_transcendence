import { PieActiveArcProps } from "@/types/dashboard";
import { PieChart } from "@mui/x-charts/PieChart";

function PieActiveArc({ datapassed }: PieActiveArcProps) {
    const colors = [
        "#5048E5",
        "#0a908a",
        "#F59E0B",
        "#e6147d",
        "#06B6D4",
    ];

    const chartData = datapassed.slice(0, 5).map((product, index) => ({
        id: product.productId,
        value: Number(product.quantitySold),
        label: product.productName,
        color: colors[index],
    }));

    return (
        <PieChart
            series={[
                {
                    data: chartData,
                    highlightScope: { fade: "global", highlight: "item" },
                    faded: {
                        innerRadius: 30,
                        additionalRadius: -30,
                        color: "gray",
                    },
                },
            ]}
            height={200}
            width={200}
        />
    );
}

export default PieActiveArc;