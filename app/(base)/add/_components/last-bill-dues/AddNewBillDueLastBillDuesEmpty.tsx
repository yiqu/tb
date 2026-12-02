import Typography from '@/components/typography/Typography';

export default function AddNewBillDueLastBillDuesEmpty() {
  return (
    <Typography variant="body1" className="text-muted-foreground">
      This subscription has no bill dues yet.
    </Typography>
  );
}
