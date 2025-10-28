# Script to push repo to GitHub
$repoName = "vibrant-animal-adventures"
$username = "Arjun" # Replace with your actual GitHub username if different

# Add GitHub remote
git remote add origin "https://github.com/$username/$repoName.git"

# Push to GitHub
git push -u origin master

Write-Host "Push attempt completed. Please check for any errors." 