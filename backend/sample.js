module.exports = function sample() {
        const categories = ['Electronics', 'Clothing', 'Home', 'Beauty', 'Sports'];
        const statuses = ['Pending', 'Completed', 'Cancelled'];

        const sampleData = [];

        // Generate 100 random records for the past 6 months
        for (let i = 0; i < 100; i++) {
            const randomDate = new Date(Date.now() - Math.floor(Math.random() * 180 * 24 * 60 * 60 * 1000));
            const category = categories[Math.floor(Math.random() * categories.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const revenue = Math.floor(Math.random() * 5000) + 100;
            const sales = Math.floor(Math.random() * 100) + 10;
            const productsSold = Math.floor(Math.random() * 50) + 5;
            const profit = revenue * (Math.random() * 0.4 + 0.1); // 10% to 50% profit margin
            const customers = Math.floor(Math.random() * 50) + 1;

            sampleData.push({
                date: randomDate,
                category,
                status,
                revenue,
                sales,
                productsSold,
                profit,
                customers
            });
        }

    return sampleData;
};
