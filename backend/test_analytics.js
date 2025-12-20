const analyticsController = require('./controllers/analyticsController');


const req = {};
const res = {
    json: (data) => {
        console.log('Success:', JSON.stringify(data, null, 2).substring(0, 100) + '...');
    },
    status: (code) => {
        console.log('Status:', code);
        return res;
    }
};

async function testAnalytics() {
    console.log('Testing getRevenueAnalytics...');
    await analyticsController.getRevenueAnalytics(req, res);

    console.log('\nTesting getAttendanceAnalytics...');
    await analyticsController.getAttendanceAnalytics(req, res);

    console.log('\nTesting getMemberAnalytics...');
    await analyticsController.getMemberAnalytics(req, res);

    console.log('\nTesting getClassAnalytics...');
    await analyticsController.getClassAnalytics(req, res);

    console.log('\nTesting getRevenueProjections...');
    await analyticsController.getRevenueProjections(req, res);

    console.log('\nTesting getComparativeAnalytics...');
    await analyticsController.getComparativeAnalytics(req, res);

    console.log('\nTesting getKeyMetrics...');
    await analyticsController.getKeyMetrics(req, res);

    process.exit(0);
}

testAnalytics();
