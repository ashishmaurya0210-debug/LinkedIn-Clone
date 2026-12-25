const User = require('../models/user');

const LABELS = { googleId: 'Google', githubId: 'GitHub' };

// "Ashish Maurya" -> "Ashish Maurya", or "Ashish Maurya 4821" if that is taken
async function pickUsername(profile) {
    const base = (profile.username || profile.displayName || 'member')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 40) || 'member';

    let name = base;
    while (await User.exists({ username: name })) {
        name = `${base} ${Math.floor(1000 + Math.random() * 9000)}`;
    }
    return name;
}

/*
 * idField is "googleId" or "githubId". currentUser is set when someone who is
 * already logged in adds Google or GitHub to their account.
 *
 * We never match accounts by email. Emails typed at signup are not verified,
 * so matching on them could hand one person's account to another.
 */
module.exports.findOrCreateSocialUser = async (idField, profile, currentUser) => {
    const label = LABELS[idField];

    if (!profile.id) {
        throw new Error(`${label} did not send an account id`);
    }

    const providerId = String(profile.id);
    const existing = await User.findOne({ [idField]: providerId });

    if (currentUser) {
        if (existing && !existing._id.equals(currentUser._id)) {
            return { message: `That ${label} account is already used by another member.` };
        }
        if (currentUser[idField] && currentUser[idField] !== providerId) {
            return { message: `Your account already has a different ${label} login.` };
        }
        await User.updateOne({ _id: currentUser._id }, { [idField]: providerId });
        return { user: await User.findById(currentUser._id) };
    }

    if (existing) {
        return { user: existing };
    }

    const photo = profile.photos?.[0]?.value;
    const details = {
        [idField]: providerId,
        email: profile.emails?.[0]?.value,
        ...(photo && { profileImage: { url: photo, filename: `${label} photo` } })
    };

    // Two people can ask for the same name at once, so try again if it is taken
    for (let attempt = 1; ; attempt++) {
        try {
            return { user: await User.create({ ...details, username: await pickUsername(profile) }) };
        } catch (err) {
            if (err.code !== 11000 || attempt === 3) {
                throw err;
            }
            // A double click may have just created this same person
            const justCreated = await User.findOne({ [idField]: providerId });
            if (justCreated) {
                return { user: justCreated };
            }
        }
    }
};
