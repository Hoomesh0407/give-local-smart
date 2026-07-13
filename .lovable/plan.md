Connect this project to GitHub using Lovable's built-in **Git sync** feature. This is a UI-driven action in the Lovable editor, not a code change, so the plan lists the exact steps to follow.

````text
1. Open the Lovable editor for this project.
2. Click the Plus (+) menu in the bottom-left chat input area.
3. Select GitHub → Connect project.
4. Authorize the Lovable GitHub App when prompted by GitHub.
5. Choose the GitHub account/organization where the repo should live.
6. Click "Create Repository" in Lovable to push the current project code to GitHub.
````

**Notes**
- This enables two-way sync: changes in Lovable push to GitHub, and changes pushed to GitHub sync back to Lovable.
- Only one GitHub account can be connected to a Lovable account at a time.
- Lovable does not currently import existing GitHub repositories; this creates a new repo from the current project.
- After connection, you can clone/edit code locally in VS Code or use GitHub Actions for CI/CD.

**No code changes are required.** If you run into any errors during authorization or repo creation, let me know the exact message and I will troubleshoot.