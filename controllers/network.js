module.exports.getNetwork = async(req , res) => {
    res.render('posts/mynetwork.ejs');
}

module.exports.getJobs = async(req , res) => {
    res.render('posts/jobs.ejs');
}