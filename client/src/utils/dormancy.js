export const DORMANCY_DAYS = 30;

export const getSkillStatus = (lastPracticeAt)=>{
    if(!lastPracticeAt){
        return{
            state: "unlogged",
            daysAgo: null,
            label: "Not logged",
            isDormant: false
        }
    }

    const diff_milliseconds = Date.now() - new Date(lastPracticeAt).getTime();
    const daysAgo = Math.max(0, Math.floor(diff_milliseconds/(1000*60*60*24)));
    const isDormant = daysAgo > DORMANCY_DAYS;
    const label = (daysAgo==0 ? "Today" : (daysAgo==1 ? "Yesterday" : `${daysAgo}d ago`));

    return{
        state: isDormant? "Dormant" : "Active",
        daysAgo,
        label,
        isDormant
    }
}