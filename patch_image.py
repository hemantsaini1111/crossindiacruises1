from PIL import Image

# Open the original image
img = Image.open('src/assets/WelcomeCard/Welcome card.png')

# The image is 1000x630 based on the inline style in the React code, but the actual resolution might be higher.
# Let's find out the actual size
print("Original size:", img.size)

# The text "PREMIUM MEMBER" is around center horizontally, and around 50-55% vertically.
# Let's just output the size for now.
